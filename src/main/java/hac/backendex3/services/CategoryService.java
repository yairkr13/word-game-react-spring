package hac.backendex3.services;

import hac.backendex3.repositories.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class CategoryService {
    private final CategoryRepository repo;

    public CategoryService(CategoryRepository repo) { this.repo = repo; }

    public List<String> getAll() {
        return repo.getAll().stream().sorted().toList();
    }

    public boolean add(String name) {
        if (name == null || name.trim().isEmpty()) return false;
        return repo.add(name);
    }

    public boolean remove(String name) {
        if (name == null || name.trim().isEmpty()) return false;
        return repo.remove(name);
    }

    public void clearAll() { repo.clearAll(); }
}
