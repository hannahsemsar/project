package org.example.library.service;

import org.example.library.domain.Member;
import org.example.library.dto.MemberRequest;
import org.example.library.dto.MemberResponse;
import org.example.library.exception.BadRequestException;
import org.example.library.exception.NotFoundException;
import org.example.library.repository.MemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class MemberService {

    private final MemberRepository memberRepository;

    public MemberService(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> findAll() {
        return memberRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public MemberResponse findById(Long id) {
        return toResponse(findEntity(id));
    }

    public MemberResponse create(MemberRequest request) {
        memberRepository.findByEmail(request.email()).ifPresent(existing -> {
            throw new BadRequestException("A member with this email already exists");
        });

        Member member = new Member();
        member.setFullName(request.fullName());
        member.setEmail(request.email());
        member.setPhone(request.phone());
        return toResponse(memberRepository.save(member));
    }

    public MemberResponse update(Long id, MemberRequest request) {
        Member member = findEntity(id);
        memberRepository.findByEmail(request.email())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException("A member with this email already exists");
                });

        member.setFullName(request.fullName());
        member.setEmail(request.email());
        member.setPhone(request.phone());
        return toResponse(memberRepository.save(member));
    }

    public void delete(Long id) {
        memberRepository.delete(findEntity(id));
    }

    public Member findEntity(Long id) {
        return memberRepository.findById(id).orElseThrow(() -> new NotFoundException("Member not found"));
    }

    private MemberResponse toResponse(Member member) {
        return new MemberResponse(member.getId(), member.getFullName(), member.getEmail(), member.getPhone());
    }
}
