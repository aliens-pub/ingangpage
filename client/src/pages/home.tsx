import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";
import LectureGroup from "@/components/lecture-group";
import ConnectionStatus from "@/components/connection-status";
import StatsPanel from "@/components/stats-panel";
import type { LectureGroup as LectureGroupType } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  
  const { data: lectureGroups = [], isLoading } = useQuery<LectureGroupType[]>({
    queryKey: ["/api/lecture-groups"],
  });

  const createGroupMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/lecture-groups", {
        title: "새 강의",
        url: "https://example.com",
        username: "사용자",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lecture-groups"] });
      toast({
        title: "새 강의 그룹이 추가되었습니다",
        description: "정보를 입력하여 그룹을 완성해주세요.",
      });
    },
    onError: () => {
      toast({
        title: "오류가 발생했습니다",
        description: "강의 그룹 추가에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const handleAddGroup = () => {
    createGroupMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-morphism rounded-2xl p-8">
          <div className="animate-pulse text-white">로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-500 opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-blue-600 opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 right-1/3 w-48 h-48 bg-purple-500 opacity-10 rounded-full blur-3xl"></div>
      </div>

      {/* Header */}
      <header className="text-center mb-16">
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-4 gradient-text">
          강의 공유 플랫폼
        </h1>
        <p className="text-lg sm:text-xl text-gray-300 font-light">
          온라인 강의 계정을 실시간으로 공유하세요
        </p>
      </header>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Lecture Groups */}
        <div className="space-y-6" data-testid="lecture-groups-container">
          {lectureGroups.length === 0 ? (
            <div className="glass-morphism rounded-2xl p-8 text-center">
              <p className="text-gray-300 text-lg mb-4">아직 강의 그룹이 없습니다</p>
              <p className="text-gray-400 text-sm">+ 버튼을 클릭하여 첫 번째 강의 그룹을 추가해보세요</p>
            </div>
          ) : (
            lectureGroups.map((group, index) => (
              <LectureGroup 
                key={group.id} 
                group={group} 
                index={index}
              />
            ))
          )}
        </div>

        {/* Add New Group Button */}
        <div className="flex justify-center">
          <button 
            onClick={handleAddGroup}
            disabled={createGroupMutation.isPending}
            className="group flex items-center space-x-3 px-8 py-4 glass-button rounded-2xl text-white font-medium transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-add-group"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 flex items-center justify-center transition-transform duration-200 group-hover:rotate-90">
              <Plus className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg">
              {createGroupMutation.isPending ? "추가 중..." : "새 강의 그룹 추가"}
            </span>
          </button>
        </div>

        {/* Statistics Panel */}
        <StatsPanel totalGroups={lectureGroups.length} />
      </div>

      {/* Connection Status */}
      <ConnectionStatus />
    </div>
  );
}
