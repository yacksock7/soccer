import { useState, useEffect, useCallback, useRef } from 'react';
import styled from 'styled-components';
import { getMatches } from '@/api/public';
import {
  getGalleries,
  getGalleryDetail,
  createGallery,
  updateGallery,
  deleteGallery,
  uploadGalleryPhotos,
  deleteGalleryPhoto,
} from '@/api/admin';
import type { Gallery, GalleryImage } from '@/api/admin';
import type { Match } from '@/api/public';

type Category = 'ALL' | 'MATCH' | 'TRAINING' | 'EVENT';

const CATEGORY_TABS: { label: string; value: Category }[] = [
  { label: '전체', value: 'ALL' },
  { label: '경기', value: 'MATCH' },
  { label: '훈련', value: 'TRAINING' },
  { label: '이벤트', value: 'EVENT' },
];

const CATEGORY_LABEL: Record<string, string> = {
  MATCH: '경기',
  TRAINING: '훈련',
  EVENT: '이벤트',
};

interface GalleryForm {
  title: string;
  description: string;
  category: 'MATCH' | 'TRAINING' | 'EVENT';
  matchId: string;
}

const INITIAL_FORM: GalleryForm = {
  title: '',
  description: '',
  category: 'MATCH',
  matchId: '',
};

export default function GalleryPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [catFilter, setCatFilter] = useState<Category>('ALL');

  // Detail view
  const [detailGallery, setDetailGallery] = useState<Gallery | null>(null);
  const [detailImages, setDetailImages] = useState<GalleryImage[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<Gallery | null>(null);
  const [form, setForm] = useState<GalleryForm>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Matches for linking
  const [allMatches, setAllMatches] = useState<Match[]>([]);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState<Gallery | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Upload ref
  const fileRef = useRef<HTMLInputElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const fetchGalleries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getGalleries(catFilter === 'ALL' ? undefined : catFilter);
      setGalleries(res.content);
    } catch {
      setError('갤러리 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  }, [catFilter]);

  useEffect(() => {
    fetchGalleries();
  }, [fetchGalleries]);

  useEffect(() => {
    getMatches().then((r) => setAllMatches(r.content)).catch(() => {});
  }, []);

  // ── Detail view ──

  const openDetail = async (gallery: Gallery) => {
    setDetailGallery(gallery);
    setDetailLoading(true);
    try {
      const detail = await getGalleryDetail(gallery.id);
      setDetailImages(detail.images ?? []);
    } catch {
      setDetailImages([]);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setDetailGallery(null);
    setDetailImages([]);
  };

  const handleUploadFiles = async (files: FileList | File[]) => {
    if (!detailGallery) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append('files', f));
      const newImages = await uploadGalleryPhotos(detailGallery.id, fd);
      setDetailImages((prev) => [...prev, ...newImages]);
      // Refresh gallery list for updated count
      fetchGalleries();
    } catch {
      alert('업로드에 실패했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    if (!detailGallery) return;
    try {
      await deleteGalleryPhoto(detailGallery.id, photoId);
      setDetailImages((prev) => prev.filter((img) => img.id !== photoId));
      fetchGalleries();
    } catch {
      alert('사진 삭제에 실패했습니다.');
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const files = e.dataTransfer.files;
    if (files.length > 0) handleUploadFiles(files);
  };

  // ── Modal ──

  const openCreateModal = () => {
    setEditingGallery(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (gallery: Gallery, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingGallery(gallery);
    setForm({
      title: gallery.title,
      description: gallery.description ?? '',
      category: gallery.category,
      matchId: gallery.matchId ? String(gallery.matchId) : '',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingGallery(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload: Partial<Gallery> = {
        title: form.title,
        description: form.description,
        category: form.category,
        matchId: form.matchId ? Number(form.matchId) : null,
      };

      if (editingGallery) {
        await updateGallery(editingGallery.id, payload);
      } else {
        await createGallery(payload);
      }
      closeModal();
      fetchGalleries();
    } catch {
      alert('저장에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGallery(deleteTarget.id);
      setDeleteTarget(null);
      if (detailGallery?.id === deleteTarget.id) closeDetail();
      fetchGalleries();
    } catch {
      alert('삭제에 실패했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  const getThumbnail = (gallery: Gallery) => {
    if (gallery.images && gallery.images.length > 0) return gallery.images[0].imageUrl;
    return null;
  };

  // ── Detail View ──
  if (detailGallery) {
    return (
      <Container>
        <BackRow>
          <GhostButton onClick={closeDetail}>목록으로</GhostButton>
          <ActionRow>
            <GhostButton onClick={(e) => openEditModal(detailGallery, e)}>수정</GhostButton>
            <DangerButton onClick={() => setDeleteTarget(detailGallery)}>삭제</DangerButton>
          </ActionRow>
        </BackRow>

        <DetailHeader>
          <PageTitle>{detailGallery.title}</PageTitle>
          <DetailMeta>
            <CatBadge>{CATEGORY_LABEL[detailGallery.category]}</CatBadge>
            <span style={{ color: '#8a8a8a', fontSize: '0.85rem' }}>
              {new Date(detailGallery.createdAt).toLocaleDateString('ko-KR')}
            </span>
          </DetailMeta>
          {detailGallery.description && (
            <DetailDesc>{detailGallery.description}</DetailDesc>
          )}
        </DetailHeader>

        {/* Upload area */}
        <DropZone
          ref={dropRef}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <HiddenInput
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleUploadFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          {uploading ? (
            <DropText>업로드 중...</DropText>
          ) : (
            <DropText>이미지를 드래그하거나 클릭하여 업로드</DropText>
          )}
        </DropZone>

        {detailLoading ? (
          <CenterMsg>불러오는 중...</CenterMsg>
        ) : detailImages.length === 0 ? (
          <CenterMsg>등록된 이미지가 없습니다.</CenterMsg>
        ) : (
          <ImageGrid>
            {detailImages.map((img) => (
              <ImageCell key={img.id}>
                <GalleryImg src={img.imageUrl} alt="" />
                <DeleteOverlay onClick={() => handleDeletePhoto(img.id)}>X</DeleteOverlay>
              </ImageCell>
            ))}
          </ImageGrid>
        )}

        {/* Delete confirmation (reused) */}
        {deleteTarget && (
          <Overlay onClick={() => setDeleteTarget(null)}>
            <ConfirmModal onClick={(e) => e.stopPropagation()}>
              <ModalTitle>앨범 삭제</ModalTitle>
              <p style={{ color: '#555', margin: '12px 0 24px' }}>
                <strong>{deleteTarget.title}</strong> 앨범을 삭제하시겠습니까?<br />모든 이미지가 함께 삭제됩니다.
              </p>
              <ModalActions>
                <GhostButton onClick={() => setDeleteTarget(null)}>취소</GhostButton>
                <DangerSolidButton onClick={handleDelete} disabled={deleting}>
                  {deleting ? '삭제 중...' : '삭제'}
                </DangerSolidButton>
              </ModalActions>
            </ConfirmModal>
          </Overlay>
        )}

        {/* Edit modal */}
        {modalOpen && (
          <Overlay onClick={closeModal}>
            <ModalBox onClick={(e) => e.stopPropagation()}>
              <ModalTitle>{editingGallery ? '앨범 수정' : '앨범 생성'}</ModalTitle>
              <Form onSubmit={handleSubmit}>
                <FieldGroup>
                  <Label>제목 *</Label>
                  <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
                </FieldGroup>
                <FieldGroup style={{ marginTop: 12 }}>
                  <Label>설명</Label>
                  <Textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} />
                </FieldGroup>
                <FormRow style={{ marginTop: 12 }}>
                  <FieldGroup>
                    <Label>카테고리 *</Label>
                    <Select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as GalleryForm['category'] }))}>
                      <option value="MATCH">경기</option>
                      <option value="TRAINING">훈련</option>
                      <option value="EVENT">이벤트</option>
                    </Select>
                  </FieldGroup>
                  <FieldGroup>
                    <Label>연관 경기</Label>
                    <Select value={form.matchId} onChange={(e) => setForm((p) => ({ ...p, matchId: e.target.value }))}>
                      <option value="">없음</option>
                      {allMatches.map((m) => (
                        <option key={m.id} value={m.id}>vs {m.opponent} ({new Date(m.matchDate).toLocaleDateString('ko-KR')})</option>
                      ))}
                    </Select>
                  </FieldGroup>
                </FormRow>
                <ModalActions>
                  <GhostButton type="button" onClick={closeModal}>취소</GhostButton>
                  <PrimaryButton type="submit" disabled={submitting}>
                    {submitting ? '저장 중...' : '저장'}
                  </PrimaryButton>
                </ModalActions>
              </Form>
            </ModalBox>
          </Overlay>
        )}
      </Container>
    );
  }

  // ── List View ──
  return (
    <Container>
      <Header>
        <PageTitle>갤러리 관리</PageTitle>
        <PrimaryButton onClick={openCreateModal}>앨범 생성</PrimaryButton>
      </Header>

      <Tabs>
        {CATEGORY_TABS.map((t) => (
          <Tab key={t.value} $active={catFilter === t.value} onClick={() => setCatFilter(t.value)}>
            {t.label}
          </Tab>
        ))}
      </Tabs>

      {error && <ErrorMsg>{error}</ErrorMsg>}

      {loading ? (
        <CenterMsg>불러오는 중...</CenterMsg>
      ) : galleries.length === 0 ? (
        <CenterMsg>등록된 앨범이 없습니다.</CenterMsg>
      ) : (
        <AlbumGrid>
          {galleries.map((g) => {
            const thumb = getThumbnail(g);
            return (
              <AlbumCard key={g.id} onClick={() => openDetail(g)}>
                <ThumbWrap>
                  {thumb ? (
                    <ThumbImg src={thumb} alt={g.title} />
                  ) : (
                    <ThumbPlaceholder>No Image</ThumbPlaceholder>
                  )}
                  <CardActions>
                    <SmallBtn onClick={(e) => openEditModal(g, e)}>수정</SmallBtn>
                    <SmallDangerBtn onClick={(e) => { e.stopPropagation(); setDeleteTarget(g); }}>삭제</SmallDangerBtn>
                  </CardActions>
                </ThumbWrap>
                <CardBody>
                  <CardTitle>{g.title}</CardTitle>
                  <CardMeta>
                    <CatBadge>{CATEGORY_LABEL[g.category]}</CatBadge>
                    <span>{g.images?.length ?? 0}장</span>
                    <span>{new Date(g.createdAt).toLocaleDateString('ko-KR')}</span>
                  </CardMeta>
                </CardBody>
              </AlbumCard>
            );
          })}
        </AlbumGrid>
      )}

      {/* ── Create / Edit Modal ── */}
      {modalOpen && (
        <Overlay onClick={closeModal}>
          <ModalBox onClick={(e) => e.stopPropagation()}>
            <ModalTitle>{editingGallery ? '앨범 수정' : '앨범 생성'}</ModalTitle>
            <Form onSubmit={handleSubmit}>
              <FieldGroup>
                <Label>제목 *</Label>
                <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} required />
              </FieldGroup>
              <FieldGroup style={{ marginTop: 12 }}>
                <Label>설명</Label>
                <Textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} />
              </FieldGroup>
              <FormRow style={{ marginTop: 12 }}>
                <FieldGroup>
                  <Label>카테고리 *</Label>
                  <Select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as GalleryForm['category'] }))}>
                    <option value="MATCH">경기</option>
                    <option value="TRAINING">훈련</option>
                    <option value="EVENT">이벤트</option>
                  </Select>
                </FieldGroup>
                <FieldGroup>
                  <Label>연관 경기</Label>
                  <Select value={form.matchId} onChange={(e) => setForm((p) => ({ ...p, matchId: e.target.value }))}>
                    <option value="">없음</option>
                    {allMatches.map((m) => (
                      <option key={m.id} value={m.id}>vs {m.opponent} ({new Date(m.matchDate).toLocaleDateString('ko-KR')})</option>
                    ))}
                  </Select>
                </FieldGroup>
              </FormRow>
              <ModalActions>
                <GhostButton type="button" onClick={closeModal}>취소</GhostButton>
                <PrimaryButton type="submit" disabled={submitting}>
                  {submitting ? '저장 중...' : '저장'}
                </PrimaryButton>
              </ModalActions>
            </Form>
          </ModalBox>
        </Overlay>
      )}

      {/* ── Delete Confirmation ── */}
      {deleteTarget && (
        <Overlay onClick={() => setDeleteTarget(null)}>
          <ConfirmModal onClick={(e) => e.stopPropagation()}>
            <ModalTitle>앨범 삭제</ModalTitle>
            <p style={{ color: '#555', margin: '12px 0 24px' }}>
              <strong>{deleteTarget.title}</strong> 앨범을 삭제하시겠습니까?<br />모든 이미지가 함께 삭제됩니다.
            </p>
            <ModalActions>
              <GhostButton onClick={() => setDeleteTarget(null)}>취소</GhostButton>
              <DangerSolidButton onClick={handleDelete} disabled={deleting}>
                {deleting ? '삭제 중...' : '삭제'}
              </DangerSolidButton>
            </ModalActions>
          </ConfirmModal>
        </Overlay>
      )}
    </Container>
  );
}

// ── Styled Components ──

const Container = styled.div``;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
`;

const PageTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a1a;
`;

const PrimaryButton = styled.button`
  background: #e63946;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  &:hover { opacity: 0.9; }
  &:disabled { opacity: 0.5; cursor: default; }
`;

const GhostButton = styled.button`
  background: transparent;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 6px 16px;
  font-size: 0.85rem;
  cursor: pointer;
  color: #333;
  &:hover { border-color: #aaa; }
`;

const DangerButton = styled(GhostButton)`
  color: #dc2626;
  border-color: #fca5a5;
  &:hover { border-color: #dc2626; }
`;

const DangerSolidButton = styled.button`
  background: #dc2626;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 20px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  &:hover { opacity: 0.9; }
  &:disabled { opacity: 0.5; cursor: default; }
`;

const Tabs = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const Tab = styled.button<{ $active: boolean }>`
  padding: 6px 18px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  background: ${({ $active }) => ($active ? '#E63946' : '#fff')};
  color: ${({ $active }) => ($active ? '#fff' : '#555')};
  border: 1px solid ${({ $active }) => ($active ? '#E63946' : '#E0E0E0')};
  &:hover { border-color: #E63946; }
`;

const CenterMsg = styled.div`
  padding: 48px;
  text-align: center;
  color: #8a8a8a;
`;

const ErrorMsg = styled.div`
  color: #dc2626;
  margin-bottom: 12px;
  font-size: 0.9rem;
`;

// ── Album Grid ──

const AlbumGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
`;

const AlbumCard = styled.div`
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }
`;

const ThumbWrap = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  background: #f0f0f0;
  overflow: hidden;
`;

const ThumbImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const ThumbPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #b0b0b0;
  font-size: 0.9rem;
`;

const CardActions = styled.div`
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
  ${AlbumCard}:hover & {
    opacity: 1;
  }
`;

const SmallBtn = styled.button`
  background: rgba(255, 255, 255, 0.95);
  border: none;
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  color: #333;
  &:hover { background: #fff; }
`;

const SmallDangerBtn = styled(SmallBtn)`
  color: #dc2626;
`;

const CardBody = styled.div`
  padding: 14px 16px;
`;

const CardTitle = styled.h4`
  font-size: 0.95rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const CardMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.78rem;
  color: #8a8a8a;
`;

const CatBadge = styled.span`
  display: inline-block;
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #eef2ff;
  color: #4f46e5;
`;

// ── Detail View ──

const BackRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
`;

const ActionRow = styled.div`
  display: flex;
  gap: 8px;
`;

const DetailHeader = styled.div`
  margin-bottom: 24px;
`;

const DetailMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
`;

const DetailDesc = styled.p`
  color: #555;
  font-size: 0.9rem;
  margin-top: 10px;
  line-height: 1.5;
`;

const DropZone = styled.div`
  border: 2px dashed #d0d0d0;
  border-radius: 12px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  margin-bottom: 24px;
  transition: border-color 0.2s, background 0.2s;
  &:hover {
    border-color: #e63946;
    background: #fef2f2;
  }
`;

const DropText = styled.p`
  color: #8a8a8a;
  font-size: 0.9rem;
`;

const HiddenInput = styled.input`
  display: none;
`;

const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
`;

const ImageCell = styled.div`
  position: relative;
  aspect-ratio: 1;
  border-radius: 10px;
  overflow: hidden;
  background: #f0f0f0;
  &:hover > div {
    opacity: 1;
  }
`;

const GalleryImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const DeleteOverlay = styled.div`
  position: absolute;
  top: 6px;
  right: 6px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(220, 38, 38, 0.85);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.2s;
  &:hover { background: #dc2626; }
`;

// ── Modal ──

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalBox = styled.div`
  background: #fff;
  border-radius: 12px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
`;

const ConfirmModal = styled(ModalBox)`
  max-width: 420px;
`;

const ModalTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 20px;
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
`;

const Form = styled.form``;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  @media (max-width: 500px) { grid-template-columns: 1fr; }
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
  color: #555;
  margin-bottom: 6px;
`;

const Input = styled.input`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  &:focus { border-color: #e63946; }
`;

const Select = styled.select`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  background: #fff;
  &:focus { border-color: #e63946; }
`;

const Textarea = styled.textarea`
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 0.9rem;
  outline: none;
  resize: vertical;
  &:focus { border-color: #e63946; }
`;
