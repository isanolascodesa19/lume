package com.lume.backend.config;

import com.lume.backend.appointment.Appointment;
import com.lume.backend.appointment.AppointmentRepository;
import com.lume.backend.appointment.AppointmentStatus;
import com.lume.backend.customer.Customer;
import com.lume.backend.customer.CustomerRepository;
import com.lume.backend.treatment.Treatment;
import com.lume.backend.treatment.TreatmentRepository;
import com.lume.backend.worker.Worker;
import com.lume.backend.worker.WorkerRepository;
import com.lume.backend.worker.WorkerRole;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDatabase(CustomerRepository customerRepository, TreatmentRepository treatmentRepository, AppointmentRepository appointmentRepository, WorkerRepository workerRepository) {
        return args -> {
            Worker laura = workerRepository.findByName("Laura Mendez")
                    .orElseGet(() -> workerRepository.save(new Worker("Laura Mendez", "laura@lume.studio", WorkerRole.ADMINISTRATOR)));
            Worker sofia = workerRepository.findByName("Sofia Navarro")
                    .orElseGet(() -> workerRepository.save(new Worker("Sofia Navarro", "sofia@lume.studio", WorkerRole.WORKER)));
            Worker marta = workerRepository.findByName("Marta Vidal")
                    .orElseGet(() -> workerRepository.save(new Worker("Marta Vidal", "marta@lume.studio", WorkerRole.WORKER)));

            int workerIndex = 0;
            for (Appointment appointment : appointmentRepository.findAll()) {
                if (appointment.getWorker() == null) {
                    appointment.setWorker(workerIndex++ % 3 == 0 ? laura : workerIndex % 2 == 0 ? sofia : marta);
                    appointmentRepository.save(appointment);
                }
            }

            if (customerRepository.count() > 0 || treatmentRepository.count() > 0) {
                return;
            }

            Customer marina = customerRepository.save(new Customer("Marina Sanz", "600 123 401", "marina@example.com", "Piel sensible"));
            Customer andrea = customerRepository.save(new Customer("Andrea Ruiz", "611 284 902", "andrea@example.com", "Prefiere productos sin perfume"));
            Customer clara = customerRepository.save(new Customer("Clara Martin", "622 517 338", "clara@example.com", ""));
            Customer lucia = customerRepository.save(new Customer("Lucia Perez", "633 804 129", "lucia@example.com", "Primera visita"));

            Treatment kobido = treatmentRepository.save(new Treatment("Masaje kobido", "Tecnica facial japonesa para relajar y activar la piel.", 50, BigDecimal.valueOf(42)));
            Treatment facial = treatmentRepository.save(new Treatment("Higiene facial profunda", "Limpieza, extraccion e hidratacion adaptada a cada piel.", 60, BigDecimal.valueOf(48)));
            Treatment eyebrows = treatmentRepository.save(new Treatment("Diseño de cejas", "Visagismo, depilacion y acabado para una mirada definida.", 30, BigDecimal.valueOf(18)));
            Treatment manicure = treatmentRepository.save(new Treatment("Manicura semipermanente", "Cuidado completo con acabado duradero y brillante.", 75, BigDecimal.valueOf(29)));

            marina.setFavoriteTreatment(kobido);
            andrea.setFavoriteTreatment(facial);
            clara.setFavoriteTreatment(eyebrows);
            lucia.setFavoriteTreatment(manicure);
            customerRepository.save(marina);
            customerRepository.save(andrea);
            customerRepository.save(clara);
            customerRepository.save(lucia);

            LocalDate today = LocalDate.of(2026, 9, 29);
            appointmentRepository.save(new Appointment(today, LocalTime.of(9, 0), AppointmentStatus.COMPLETED, "", marina, kobido, laura));
            appointmentRepository.save(new Appointment(today, LocalTime.of(11, 30), AppointmentStatus.CONFIRMED, "", andrea, facial, sofia));
            appointmentRepository.save(new Appointment(today, LocalTime.of(13, 0), AppointmentStatus.CONFIRMED, "", clara, eyebrows, marta));
            appointmentRepository.save(new Appointment(today, LocalTime.of(16, 0), AppointmentStatus.PENDING, "", lucia, manicure, laura));
        };
    }
}
