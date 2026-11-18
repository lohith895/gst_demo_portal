package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankAccount;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface DemoBankAccountRepository extends MongoRepository<DemoBankAccount, String> {
    Optional<DemoBankAccount> findByAccountNumber(String accountNumber);
    List<DemoBankAccount> findByUsername(String username);
    Optional<DemoBankAccount> findFirstByUsernameAndActiveTrue(String username);
}
