package org.example.library.config;

import org.example.library.domain.AppUser;
import org.example.library.domain.Book;
import org.example.library.domain.Member;
import org.example.library.domain.Role;
import org.example.library.repository.BookRepository;
import org.example.library.repository.MemberRepository;
import org.example.library.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedData(BookRepository bookRepository,
                               MemberRepository memberRepository,
                               UserRepository userRepository,
                               PasswordEncoder passwordEncoder) {
        return args -> {
            if (bookRepository.count() == 0) {
                Book cleanCode = new Book();
                cleanCode.setTitle("Clean Code");
                cleanCode.setAuthor("Robert C. Martin");
                cleanCode.setIsbn("9780132350884");
                cleanCode.setTotalCopies(5);
                cleanCode.setAvailableCopies(5);
                bookRepository.save(cleanCode);
            }

            if (memberRepository.count() == 0) {
                Member member = new Member();
                member.setFullName("Amir Example");
                member.setEmail("amir@example.com");
                member.setPhone("+1-555-0101");
                memberRepository.save(member);
            }

            if (userRepository.count() == 0) {
                AppUser admin = new AppUser();
                admin.setUsername("admin");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole(Role.ADMIN);
                admin.setEnabled(true);
                userRepository.save(admin);

                AppUser user = new AppUser();
                user.setUsername("user");
                user.setPassword(passwordEncoder.encode("user123"));
                user.setRole(Role.USER);
                user.setEnabled(true);
                userRepository.save(user);

                System.out.println("=== Default accounts created ===");
                System.out.println("Admin -> username: admin  password: admin123");
                System.out.println("User  -> username: user   password: user123");
            }
        };
    }
}
