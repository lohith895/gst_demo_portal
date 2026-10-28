package com.gst.portal.repositories;

import com.gst.portal.models.PaymentBank;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentBankRepository extends MongoRepository<PaymentBank, String> {
    Optional<PaymentBank> findByBankCode(String bankCode);
    
    List<PaymentBank> findByEnabledTrueOrderByDisplayOrderAsc();

    @Query("{ 'enabled': true, 'isPreferred': true }")
    List<PaymentBank> findPreferredBanksOrderByPreferredOrderAsc();

    @Query("{ 'enabled': true, 'supportedModes': ?0 }")
    List<PaymentBank> findByEnabledTrueAndSupportedModesContaining(String mode);
}
