package com.kpa.core.db;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.nio.file.Path;
import java.util.UUID;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.FileSystemResource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

@SpringBootTest
@Testcontainers
@Transactional
class DatabaseMigrationIT {
    @Container
    static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:16-alpine");

    @DynamicPropertySource
    static void configurePostgres(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    @Autowired
    JdbcTemplate db;

    @Autowired
    Flyway flyway;

    @Test
    void migratesFromEmptyWithoutDemoData() {
        flyway.validate();
        assertThat(flyway.info().pending()).isEmpty();
        assertThat(db.queryForObject("SELECT count(*) FROM users", Long.class)).isZero();
    }

    @Test
    void localSeedCanRunTwice() {
        var seed = new FileSystemResource(Path.of("..", "..", "docs", "db", "seed.sql"));
        new ResourceDatabasePopulator(seed, seed).execute(db.getDataSource());
        assertThat(db.queryForObject("""
                SELECT count(*) FROM users u
                JOIN workspaces w ON w.owner_id = u.id
                JOIN workspace_members m ON m.workspace_id = w.id AND m.user_id = u.id AND m.role = 'OWNER'
                JOIN sources s ON s.workspace_id = w.id
                WHERE u.role = 'PLATFORM_ADMIN' AND u.status = 'SUSPENDED'
                  AND u.password_hash IS NULL AND u.google_subject IS NULL
                """, Long.class)).isEqualTo(3L);
        assertThat(db.queryForObject("SELECT count(*) FROM workspaces", Long.class))
                .isEqualTo(1L);
    }

    @Test
    void folderNamesAreUniqueWithinEachParentIncludingTheWorkspaceRoot() {
        UUID owner = addUser("alice@example.org");
        UUID workspace = addWorkspace(owner);
        String insert = "INSERT INTO folders (workspace_id, parent_id, name) VALUES (?, ?, 'Notes') RETURNING id";
        UUID root = db.queryForObject(insert, UUID.class, workspace, null);
        db.queryForObject(insert, UUID.class, workspace, root);
        db.queryForObject(insert, UUID.class, addWorkspace(owner), null);
        assertThatThrownBy(() -> db.queryForObject(insert, UUID.class, workspace, null))
                .isInstanceOf(DuplicateKeyException.class);
    }

    @Test
    void rejectsTagFromAnotherWorkspace() {
        UUID user = addUser("alice@example.org");
        UUID first = addWorkspace(user);
        UUID second = addWorkspace(user);
        UUID tag = db.queryForObject(
                "INSERT INTO tags (workspace_id, name) VALUES (?, 'Java') RETURNING id", UUID.class, second);
        UUID source = db.queryForObject("""
                INSERT INTO sources (workspace_id, added_by, title, kind, url, content_sha256)
                VALUES (?, ?, 'Article', 'WEB', 'https://example.org', sha256('example')) RETURNING id
                """, UUID.class, first, user);
        assertThatThrownBy(() -> db.update(
                        "INSERT INTO source_tags (workspace_id, source_id, tag_id) VALUES (?, ?, ?)",
                        first,
                        source,
                        tag))
                .isInstanceOf(DataIntegrityViolationException.class)
                .rootCause()
                .isInstanceOf(java.sql.SQLException.class)
                .extracting(error -> ((java.sql.SQLException) error).getSQLState())
                .isEqualTo("23503");
    }

    @Test
    void rejectsEvidenceBelongingToAnotherLearner() {
        UUID alice = addUser("alice@example.org");
        UUID bob = addUser("bob@example.org");
        UUID workspace = addWorkspace(alice);
        UUID event = db.queryForObject("""
                INSERT INTO learning_events (workspace_id, user_id, kind, details)
                VALUES (?, ?, 'STUDY', '{}') RETURNING id
                """, UUID.class, workspace, alice);
        assertThatThrownBy(() -> db.update("""
                INSERT INTO learner_facts (workspace_id, user_id, evidence_id, statement, confidence)
                VALUES (?, ?, ?, 'Needs review', 0.75)
                """, workspace, bob, event))
                .isInstanceOf(DataIntegrityViolationException.class)
                .rootCause()
                .isInstanceOf(java.sql.SQLException.class)
                .extracting(error -> ((java.sql.SQLException) error).getSQLState())
                .isEqualTo("23503");
    }

    @Test
    void rollbackPreservesEarlierRevisionsAndCannotReferToAFutureVersion() {
        UUID author = addUser("alice@example.org");
        UUID workspace = addWorkspace(author);
        UUID page = db.queryForObject(
                "INSERT INTO wiki_pages (workspace_id, slug, kind) VALUES (?, 'intro', 'concept') RETURNING id",
                UUID.class,
                workspace);
        String insert = """
                INSERT INTO wiki_revisions
                  (workspace_id, page_id, version, title, markdown, origin, author_id, restored_version)
                VALUES (?, ?, ?, 'Intro', ?, ?, ?, ?)
                """;
        db.update(insert, workspace, page, 1, "A", "USER", author, null);
        db.update(insert, workspace, page, 2, "B", "USER", author, null);
        db.update(insert, workspace, page, 3, "A", "ROLLBACK", author, 1);
        assertThat(db.queryForList("""
                SELECT markdown FROM wiki_revisions WHERE workspace_id = ? AND page_id = ? ORDER BY version
                """, String.class, workspace, page)).containsExactly("A", "B", "A");
        assertThat(db.queryForObject("SELECT version FROM wiki_pages_current WHERE page_id = ?", Integer.class, page))
                .isEqualTo(3);
        assertThatThrownBy(() -> db.update(insert, workspace, page, 4, "C", "ROLLBACK", author, 5))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    void rejectsSecondOwner() {
        UUID workspace = addWorkspace(addUser("alice@example.org"));
        UUID bob = addUser("bob@example.org");
        assertThatThrownBy(() -> db.update(
                        "INSERT INTO workspace_members (workspace_id,user_id,role) VALUES (?,?,'OWNER')",
                        workspace,
                        bob))
                .isInstanceOf(DuplicateKeyException.class);
    }

    @Test
    void allowsReinvitingOnlyAfterClosingPendingInvitation() {
        UUID owner = addUser("alice@example.org");
        UUID workspace = addWorkspace(owner);
        String insert = """
                INSERT INTO workspace_invitations (workspace_id, invited_by, email, role, token_digest, expires_at)
                VALUES (?, ?, 'bob@example.org', 'ADMIN', ?, now() + interval '1 day')
                """;
        db.update(insert, workspace, owner, "first");
        db.update("UPDATE workspace_invitations SET revoked_at = now() WHERE workspace_id = ?", workspace);
        db.update(insert, workspace, owner, "second");
        assertThatThrownBy(() -> db.update(insert, workspace, owner, "third"))
                .isInstanceOf(DuplicateKeyException.class);
    }

    @Test
    void uniqueSlugAppliesOnlyToActivePagesInSameWorkspace() {
        UUID owner = addUser("alice@example.org");
        UUID workspace = addWorkspace(owner);
        String insert = "INSERT INTO wiki_pages (workspace_id, slug, kind) VALUES (?, 'intro', 'overview')";
        db.update(insert, workspace);
        db.update(insert, addWorkspace(owner));
        db.update("UPDATE wiki_pages SET archived_at = now() WHERE workspace_id = ?", workspace);
        db.update(insert, workspace);
        assertThatThrownBy(() -> db.update(insert, workspace)).isInstanceOf(DuplicateKeyException.class);
    }

    @Test
    void findsDuplicateContentWithoutBlockingAnExplicitCopy() {
        UUID owner = addUser("alice@example.org");
        UUID workspace = addWorkspace(owner);
        String insert = """
                INSERT INTO sources (workspace_id, added_by, title, kind, original_key, size_bytes, content_sha256)
                VALUES (?, ?, 'Lecture', 'VIDEO', ?, 60000000, sha256('lecture'))
                """;
        db.update(insert, workspace, owner, "video1");
        db.update(insert, workspace, owner, "video2");
        db.update(insert, addWorkspace(owner), owner, "video3");
        assertThat(db.queryForObject(
                        "SELECT count(*) FROM sources WHERE workspace_id = ? AND content_sha256 = sha256('lecture')",
                        Long.class,
                        workspace))
                .isEqualTo(2);
    }

    @Test
    void wikiBatchCannotIncludeAnotherWorkspaceSource() {
        UUID owner = addUser("alice@example.org");
        UUID workspace = addWorkspace(owner);
        UUID job = db.queryForObject(
                "INSERT INTO jobs (workspace_id,requested_by,kind) VALUES (?,?,'WIKI_UPDATE') RETURNING id",
                UUID.class,
                workspace,
                owner);
        UUID source = db.queryForObject(
                "INSERT INTO sources (workspace_id,added_by,title,kind,url,content_sha256) VALUES (?,?,'Intro','WEB','https://example.org',sha256('example')) RETURNING id",
                UUID.class,
                addWorkspace(owner),
                owner);
        assertThatThrownBy(() -> db.update("INSERT INTO job_sources VALUES (?,?,?)", workspace, job, source))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    private UUID addUser(String email) {
        return db.queryForObject(
                "INSERT INTO users (email, display_name) VALUES (?, 'Learner') RETURNING id", UUID.class, email);
    }

    private UUID addWorkspace(UUID owner) {
        UUID workspace = db.queryForObject(
                "INSERT INTO workspaces (owner_id, name) VALUES (?, 'Demo') RETURNING id", UUID.class, owner);
        db.update("INSERT INTO workspace_members (workspace_id,user_id,role) VALUES (?,?,'OWNER')", workspace, owner);
        return workspace;
    }
}
