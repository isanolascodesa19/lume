package com.lume.backend.appointment;

import com.lume.backend.common.ResourceNotFoundException;
import com.lume.backend.customer.Customer;
import com.lume.backend.customer.CustomerRepository;
import com.lume.backend.treatment.Treatment;
import com.lume.backend.treatment.TreatmentRepository;
import com.lume.backend.worker.Worker;
import com.lume.backend.worker.WorkerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final CustomerRepository customerRepository;
    private final TreatmentRepository treatmentRepository;
    private final WorkerRepository workerRepository;

    public AppointmentService(AppointmentRepository appointmentRepository, CustomerRepository customerRepository, TreatmentRepository treatmentRepository, WorkerRepository workerRepository) {
        this.appointmentRepository = appointmentRepository;
        this.customerRepository = customerRepository;
        this.treatmentRepository = treatmentRepository;
        this.workerRepository = workerRepository;
    }

    @Transactional(readOnly = true)
    public List<Appointment> findAll(LocalDate date) {
        if (date == null) {
            return appointmentRepository.findAllByOrderByDateAscTimeAsc();
        }
        return appointmentRepository.findByDateOrderByTimeAsc(date);
    }

    @Transactional(readOnly = true)
    public Appointment findById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la cita con id " + id));
    }

    @Transactional
    public Appointment create(AppointmentRequest request) {
        Customer customer = findCustomer(request.getCustomerId());
        Treatment treatment = findTreatment(request.getTreatmentId());
        Worker worker = findWorker(request.getWorkerId());
        Appointment appointment = new Appointment(request.getDate(), request.getTime(), request.getStatus(), request.getNotes(), customer, treatment, worker);
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment update(Long id, AppointmentRequest request) {
        Appointment appointment = findById(id);
        appointment.setDate(request.getDate());
        appointment.setTime(request.getTime());
        appointment.setStatus(request.getStatus() == null ? AppointmentStatus.PENDING : request.getStatus());
        appointment.setNotes(request.getNotes());
        appointment.setCustomer(findCustomer(request.getCustomerId()));
        appointment.setTreatment(findTreatment(request.getTreatmentId()));
        appointment.setWorker(findWorker(request.getWorkerId()));
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public void delete(Long id) {
        Appointment appointment = findById(id);
        appointmentRepository.delete(appointment);
    }

    private Customer findCustomer(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la clienta con id " + id));
    }

    private Treatment findTreatment(Long id) {
        return treatmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe el tratamiento con id " + id));
    }

    private Worker findWorker(Long id) {
        return workerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No existe la trabajadora con id " + id));
    }
}
