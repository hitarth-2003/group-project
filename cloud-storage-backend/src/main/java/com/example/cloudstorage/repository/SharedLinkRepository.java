package com.example.cloudstorage.repository;

import com.example.cloudstorage.model.SharedLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SharedLinkRepository extends JpaRepository<SharedLink, Long> {
    List<SharedLink> findByOwnerUsernameOrderByCreatedAtDesc(String ownerUsername);

    Optional<SharedLink> findByIdAndOwnerUsername(Long id, String ownerUsername);

    Optional<SharedLink> findByToken(String token);
}
