import { DSCard, PageWrapper, Section, SectionInner, TitleBlock } from "@/components/design-system";
import {
  Plus, Loader2, Trash2, Search, FileText, Users, RefreshCw, Pencil, Gift, Clock,
  CheckCircle2, Calendar, GripVertical, Eye, ExternalLink, DollarSign, ClipboardList,
  Check, Stethoscope, AlertTriangle, Zap, UserX, UserCheck, Upload, MessageCircle,
  Briefcase, AlertCircle, X, TrendingUp, Send, PartyPopper, MapPin, KeyRound,
  FileX, FileCheck, Download, Copy, Cake, XCircle, UsersRound, UserPlus, Ticket,
  Target, Shield, Receipt, Phone, Palette, Minus, MessageSquare, Mail,
  LogOut, Lock, ListOrdered, List, Link2, LayoutTemplate, Key, Image, History,
  Grid2x2, FileSpreadsheet, FileSignature, FileClock, ChevronUp, ChevronRight,
  ChevronLeft, ChevronDown, CheckCircle, Camera, CalendarDays, Building2, Ban,
  ArrowUpDown, LayoutDashboard, Settings, ClipboardCheck, Menu, Star, Bell,
  Home, Heart, Info, HelpCircle, Share2, Bookmark, Tag, Filter, SortAsc, Edit3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const iconGroups: { title: string; icons: { icon: LucideIcon; name: string }[] }[] = [
  {
    title: "Ações",
    icons: [
      { icon: Plus, name: "Plus" },
      { icon: Pencil, name: "Pencil" },
      { icon: Edit3, name: "Edit3" },
      { icon: Trash2, name: "Trash2" },
      { icon: Copy, name: "Copy" },
      { icon: Download, name: "Download" },
      { icon: Upload, name: "Upload" },
      { icon: Share2, name: "Share2" },
      { icon: Send, name: "Send" },
      { icon: Search, name: "Search" },
      { icon: Filter, name: "Filter" },
      { icon: SortAsc, name: "SortAsc" },
      { icon: ArrowUpDown, name: "ArrowUpDown" },
      { icon: RefreshCw, name: "RefreshCw" },
      { icon: ExternalLink, name: "ExternalLink" },
      { icon: Link2, name: "Link2" },
    ],
  },
  {
    title: "Status & Feedback",
    icons: [
      { icon: Check, name: "Check" },
      { icon: CheckCircle, name: "CheckCircle" },
      { icon: CheckCircle2, name: "CheckCircle2" },
      { icon: AlertCircle, name: "AlertCircle" },
      { icon: AlertTriangle, name: "AlertTriangle" },
      { icon: XCircle, name: "XCircle" },
      { icon: X, name: "X" },
      { icon: Info, name: "Info" },
      { icon: HelpCircle, name: "HelpCircle" },
      { icon: Ban, name: "Ban" },
      { icon: Loader2, name: "Loader2" },
      { icon: Shield, name: "Shield" },
    ],
  },
  {
    title: "Usuários & Pessoas",
    icons: [
      { icon: Users, name: "Users" },
      { icon: UsersRound, name: "UsersRound" },
      { icon: UserPlus, name: "UserPlus" },
      { icon: UserCheck, name: "UserCheck" },
      { icon: UserX, name: "UserX" },
    ],
  },
  {
    title: "Arquivos & Documentos",
    icons: [
      { icon: FileText, name: "FileText" },
      { icon: FileCheck, name: "FileCheck" },
      { icon: FileX, name: "FileX" },
      { icon: FileClock, name: "FileClock" },
      { icon: FileSpreadsheet, name: "FileSpreadsheet" },
      { icon: FileSignature, name: "FileSignature" },
      { icon: ClipboardList, name: "ClipboardList" },
      { icon: ClipboardCheck, name: "ClipboardCheck" },
      { icon: Image, name: "Image" },
    ],
  },
  {
    title: "Navegação & Layout",
    icons: [
      { icon: LayoutDashboard, name: "LayoutDashboard" },
      { icon: LayoutTemplate, name: "LayoutTemplate" },
      { icon: Grid2x2, name: "Grid2x2" },
      { icon: List, name: "List" },
      { icon: ListOrdered, name: "ListOrdered" },
      { icon: Menu, name: "Menu" },
      { icon: ChevronLeft, name: "ChevronLeft" },
      { icon: ChevronRight, name: "ChevronRight" },
      { icon: ChevronUp, name: "ChevronUp" },
      { icon: ChevronDown, name: "ChevronDown" },
      { icon: GripVertical, name: "GripVertical" },
      { icon: Home, name: "Home" },
    ],
  },
  {
    title: "Negócio & Finanças",
    icons: [
      { icon: DollarSign, name: "DollarSign" },
      { icon: Receipt, name: "Receipt" },
      { icon: Briefcase, name: "Briefcase" },
      { icon: TrendingUp, name: "TrendingUp" },
      { icon: Target, name: "Target" },
      { icon: Ticket, name: "Ticket" },
      { icon: Gift, name: "Gift" },
      { icon: Zap, name: "Zap" },
    ],
  },
  {
    title: "Comunicação",
    icons: [
      { icon: MessageSquare, name: "MessageSquare" },
      { icon: MessageCircle, name: "MessageCircle" },
      { icon: Mail, name: "Mail" },
      { icon: Phone, name: "Phone" },
      { icon: Bell, name: "Bell" },
    ],
  },
  {
    title: "Tempo & Calendário",
    icons: [
      { icon: Calendar, name: "Calendar" },
      { icon: CalendarDays, name: "CalendarDays" },
      { icon: Clock, name: "Clock" },
      { icon: FileClock, name: "FileClock" },
      { icon: History, name: "History" },
      { icon: Cake, name: "Cake" },
      { icon: PartyPopper, name: "PartyPopper" },
    ],
  },
  {
    title: "Misc",
    icons: [
      { icon: Settings, name: "Settings" },
      { icon: Eye, name: "Eye" },
      { icon: Star, name: "Star" },
      { icon: Heart, name: "Heart" },
      { icon: Bookmark, name: "Bookmark" },
      { icon: Tag, name: "Tag" },
      { icon: MapPin, name: "MapPin" },
      { icon: Building2, name: "Building2" },
      { icon: Stethoscope, name: "Stethoscope" },
      { icon: Palette, name: "Palette" },
      { icon: Key, name: "Key" },
      { icon: KeyRound, name: "KeyRound" },
      { icon: Lock, name: "Lock" },
      { icon: LogOut, name: "LogOut" },
      { icon: Camera, name: "Camera" },
      { icon: Minus, name: "Minus" },
    ],
  },
];

export default function IconesPage() {
  return (
    <PageWrapper>
      {iconGroups.map((group, i) => (
        <Section key={group.title} chamfered={i === 0}>
          <SectionInner className="space-y-6">
            <TitleBlock eyebrow="Ícones" title={group.title} />
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
              {group.icons.map(({ icon: Icon, name }) => (
                <DSCard
                  key={name}
                  className="flex flex-col items-center gap-2 p-3 text-center"
                >
                  <Icon className="h-5 w-5 text-foreground" />
                  <span className="font-mono text-[10px] leading-tight text-muted-foreground">{name}</span>
                </DSCard>
              ))}
            </div>
          </SectionInner>
        </Section>
      ))}
    </PageWrapper>
  );
}
