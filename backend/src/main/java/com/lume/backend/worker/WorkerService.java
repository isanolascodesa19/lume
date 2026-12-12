package com.lume.backend.worker;

import com.lume.backend.common.ResourceNotFoundException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WorkerService {

    private final WorkerRepository repository;

    public WorkerService(WorkerRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Worker> findAll(boolean onlyActive) {
        if (onlyActive) {
            return repository.findByActiveTrue(Sort.by(Sort.Direction.ASC, "name"));
        }
        return repository.findAll(Sort.by(Sort.Direction.ASC, "name"));
    }

    @Transactional(readOnly = true)
    public Worker findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la trabajadora con id " + id));
    }

    @Transactional
    public Worker create(WorkerRequest request) {
        Worker worker = new Worker(request.getName(), request.getEmail(), request.getRole());
        worker.setActive(request.isActive());
        return repository.save(worker);
    }

    @Transactional
    public Worker update(Long id, WorkerRequest request) {
        Worker worker = findById(id);
        worker.setName(request.getName());
        worker.setEmail(request.getEmail());
        worker.setRole(request.getRole());
        worker.setActive(request.isActive());
        return repository.save(worker);
    }

    @Transactional
    public void delete(Long id) {
        Worker worker = findById(id);
        repository.delete(worker);
    }
}
