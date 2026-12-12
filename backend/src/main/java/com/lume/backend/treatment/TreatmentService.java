package com.lume.backend.treatment;

import com.lume.backend.common.ResourceNotFoundException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TreatmentService {

    private final TreatmentRepository repository;

    public TreatmentService(TreatmentRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Treatment> findAll(boolean onlyActive) {
        if (onlyActive) {
            return repository.findByActiveTrueOrderByNameAsc();
        }
        return repository.findAll(Sort.by(Sort.Direction.ASC, "name"));
    }

    @Transactional(readOnly = true)
    public Treatment findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el tratamiento con id " + id));
    }

    @Transactional
    public Treatment create(TreatmentRequest request) {
        Treatment treatment = new Treatment(request.getName(), request.getDescription(), request.getDurationMinutes(), request.getPrice());
        treatment.setActive(request.isActive());
        return repository.save(treatment);
    }

    @Transactional
    public Treatment update(Long id, TreatmentRequest request) {
        Treatment treatment = findById(id);
        treatment.setName(request.getName());
        treatment.setDescription(request.getDescription());
        treatment.setDurationMinutes(request.getDurationMinutes());
        treatment.setPrice(request.getPrice());
        treatment.setActive(request.isActive());
        return repository.save(treatment);
    }

    @Transactional
    public void delete(Long id) {
        Treatment treatment = findById(id);
        repository.delete(treatment);
    }
}
