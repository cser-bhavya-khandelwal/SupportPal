package com.example.maintenance.repository;

import com.example.maintenance.entity.OverdueEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OverdueEventRepository extends JpaRepository<OverdueEvent, Long> {
}
