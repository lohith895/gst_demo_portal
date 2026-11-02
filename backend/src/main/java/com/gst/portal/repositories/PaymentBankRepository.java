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

    @Query(value = "{ 'enabled': true, 'isPreferred': true }", sort = "{ 'preferredOrder': 1, 'displayOrder': 1 }")
    List<PaymentBank> findPreferredBanksOrderByPreferredOrderAsc();

    @Query(value = "{ 'enabled': true, 'supportedModes': ?0 }", sort = "{ 'displayOrder': 1 }")
    List<PaymentBank> findByEnabledTrueAndSupportedModesContaining(String mode);
}
