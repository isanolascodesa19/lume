package com.lume.backend.worker;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkerRepository extends JpaRepository<Worker, Long> {

    List<Worker> findByActiveTrue(Sort sort);

    Optional<Worker> findByName(String name);
}
