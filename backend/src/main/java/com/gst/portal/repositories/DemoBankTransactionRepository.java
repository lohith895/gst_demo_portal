package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DemoBankTransactionRepository extends MongoRepository<DemoBankTransaction, String> {

    List<DemoBankTransaction> findByAccountNumberOrderByTransactionDateDesc(String accountNumber);

    List<DemoBankTransaction> findByUsernameOrderByTransactionDateDesc(String username);

    List<DemoBankTransaction> findTop10ByAccountNumberOrderByTransactionDateDesc(String accountNumber);
}
