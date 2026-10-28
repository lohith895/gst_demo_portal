package com.gst.portal.repositories;

import com.gst.portal.models.PaymentMethodConfig;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentMethodConfigRepository extends MongoRepository<PaymentMethodConfig, String> {
    Optional<PaymentMethodConfig> findByMethodCode(String methodCode);
    List<PaymentMethodConfig> findByEnabledTrueOrderByDisplayOrderAsc();
}
