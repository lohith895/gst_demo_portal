package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankPaymentSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DemoBankPaymentSessionRepository extends MongoRepository<DemoBankPaymentSession, String> {
    Optional<DemoBankPaymentSession> findBySessionId(String sessionId);
    Optional<DemoBankPaymentSession> findFirstByCpinAndStatus(String cpin, String status);
}
