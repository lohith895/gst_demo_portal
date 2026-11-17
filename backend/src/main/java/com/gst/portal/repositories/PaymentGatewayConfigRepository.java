package com.gst.portal.repositories;

import com.gst.portal.models.PaymentGatewayConfig;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface PaymentGatewayConfigRepository extends MongoRepository<PaymentGatewayConfig, String> {
    Optional<PaymentGatewayConfig> findFirstByActiveTrueOrderByUpdatedAtDesc();
    Optional<PaymentGatewayConfig> findByGatewayName(String gatewayName);
}

