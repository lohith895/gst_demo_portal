package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DemoBankTransactionRepository extends MongoRepository<DemoBankTransaction, String> {

    List<DemoBankTransaction> findByAccountNumberOrderByTransactionDateDesc(String accountNumber);

    List<DemoBankTransaction> findByUsernameOrderByTransactionDateDesc(String username);

    List<DemoBankTransaction> findTop10ByAccountNumberOrderByTransactionDateDesc(String accountNumber);
}
