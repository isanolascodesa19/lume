package com.lume.backend.customer;

import com.lume.backend.common.ResourceNotFoundException;
import com.lume.backend.treatment.Treatment;
import com.lume.backend.treatment.TreatmentRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository repository;
    private final TreatmentRepository treatmentRepository;

    public CustomerService(CustomerRepository repository, TreatmentRepository treatmentRepository) {
        this.repository = repository;
        this.treatmentRepository = treatmentRepository;
    }

    @Transactional(readOnly = true)
    public List<Customer> findAll(String search) {
        if (search == null || search.trim().isEmpty()) {
            return repository.findAll(Sort.by(Sort.Direction.ASC, "name"));
        }
        return repository.findByNameContainingIgnoreCaseOrderByNameAsc(search.trim());
    }

    @Transactional(readOnly = true)
    public Customer findById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la clienta con id " + id));
    }

    @Transactional
    public Customer create(CustomerRequest request) {
        Customer customer = new Customer(request.getName(), request.getPhone(), request.getEmail(), request.getNotes());
        customer.setFavoriteTreatment(findFavoriteTreatment(request.getFavoriteTreatmentId()));
        return repository.save(customer);
    }

    @Transactional
    public Customer update(Long id, CustomerRequest request) {
        Customer customer = findById(id);
        customer.setName(request.getName());
        customer.setPhone(request.getPhone());
        customer.setEmail(request.getEmail());
        customer.setNotes(request.getNotes());
        customer.setFavoriteTreatment(findFavoriteTreatment(request.getFavoriteTreatmentId()));
        return repository.save(customer);
    }

    @Transactional
    public void delete(Long id) {
        Customer customer = findById(id);
        repository.delete(customer);
    }

    private Treatment findFavoriteTreatment(Long treatmentId) {
        if (treatmentId == null) return null;
        return treatmentRepository.findById(treatmentId)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el tratamiento favorito con id " + treatmentId));
    }
}
