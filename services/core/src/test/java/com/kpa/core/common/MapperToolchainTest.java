package com.kpa.core.common;

import static org.assertj.core.api.Assertions.assertThat;

import lombok.Builder;
import lombok.Value;
import org.junit.jupiter.api.Test;
import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

/**
 * Not a feature test — just proves the Lombok + MapStruct annotation processor wiring in pom.xml
 * (ordering, lombok-mapstruct-binding) actually works together before anyone builds a real
 * module on top of it.
 */
class MapperToolchainTest {

    @Value
    @Builder
    static class Source {
        String name;
        int count;
    }

    record Target(String name, int count) {}

    @Mapper
    interface SourceMapper {
        SourceMapper INSTANCE = Mappers.getMapper(SourceMapper.class);

        Target toTarget(Source source);
    }

    @Test
    void mapsLombokBuilderSourceToTarget() {
        Source source = Source.builder().name("kpa").count(2).build();

        Target target = SourceMapper.INSTANCE.toTarget(source);

        assertThat(target.name()).isEqualTo("kpa");
        assertThat(target.count()).isEqualTo(2);
    }
}
