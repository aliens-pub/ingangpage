import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { insertLectureGroupSchema, type LectureGroup, type InsertLectureGroup } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket } from "@/hooks/use-websocket";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface LectureGroupProps {
  group: LectureGroup;
  index: number;
}

const statusColors = [
  "bg-green-400 shadow-green-400/50",
  "bg-yellow-400 shadow-yellow-400/50", 
  "bg-blue-400 shadow-blue-400/50",
  "bg-purple-400 shadow-purple-400/50",
  "bg-pink-400 shadow-pink-400/50",
];

const userAvatarColors = [
  "from-cyan-400 to-blue-500",
  "from-purple-400 to-pink-500",
  "from-green-400 to-emerald-500",
  "from-orange-400 to-red-500",
  "from-indigo-400 to-purple-500",
];

export default function LectureGroup({ group, index }: LectureGroupProps) {
  const { toast } = useToast();
  const { sendTyping, sendStopTyping, isTyping: isUserTyping } = useWebSocket();
  const typingTimeoutRef = useRef<Record<string, NodeJS.Timeout>>({});
  
  const form = useForm<InsertLectureGroup>({
    resolver: zodResolver(insertLectureGroupSchema),
    defaultValues: {
      title: group.title,
      url: group.url,
      username: group.username,
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: InsertLectureGroup) => {
      const response = await apiRequest("PATCH", `/api/lecture-groups/${group.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lecture-groups"] });
      toast({
        title: "저장되었습니다",
        description: "강의 그룹 정보가 성공적으로 업데이트되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "저장 실패",
        description: "강의 그룹 정보 저장에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/lecture-groups/${group.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/lecture-groups"] });
      toast({
        title: "삭제되었습니다",
        description: "강의 그룹이 성공적으로 삭제되었습니다.",
      });
    },
    onError: () => {
      toast({
        title: "삭제 실패",
        description: "강의 그룹 삭제에 실패했습니다.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertLectureGroup) => {
    updateMutation.mutate(data);
  };

  const handleDelete = () => {
    if (window.confirm("정말로 이 강의 그룹을 삭제하시겠습니까?")) {
      deleteMutation.mutate();
    }
  };

  const handleFieldChange = (fieldName: string, value: string) => {
    // Send typing indicator
    sendTyping(group.id, fieldName);
    
    // Clear previous timeout for this field
    if (typingTimeoutRef.current[fieldName]) {
      clearTimeout(typingTimeoutRef.current[fieldName]);
    }
    
    // Set timeout to stop typing indicator
    typingTimeoutRef.current[fieldName] = setTimeout(() => {
      sendStopTyping(group.id, fieldName);
    }, 1500);
  };

  useEffect(() => {
    return () => {
      // Cleanup timeouts when component unmounts
      Object.values(typingTimeoutRef.current).forEach(timeout => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, []);

  const statusColor = statusColors[index % statusColors.length];
  const avatarColor = userAvatarColors[index % userAvatarColors.length];

  return (
    <div 
      className="glass-morphism rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:shadow-2xl animate-fadeIn"
      data-testid={`lecture-group-${group.id}`}
    >
      {/* Group Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`w-3 h-3 rounded-full ${statusColor}`}></div>
          <h3 className="text-xl font-semibold text-white">
            강의 그룹 #{index + 1}
          </h3>
        </div>
        
        {/* Real-time users indicator */}
        <div className="flex items-center space-x-2 text-sm text-gray-300">
          <div className="flex -space-x-2">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${avatarColor} border-2 border-white/20 flex items-center justify-center text-xs font-medium`}>
              {group.username ? group.username[0]?.toUpperCase() || "?" : "?"}
            </div>
          </div>
          <span className="text-xs text-gray-400">
            {group.title || group.url || group.username ? "1명 접속중" : "대기중"}
          </span>
        </div>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 강의명 Input */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="block text-sm font-medium text-gray-200">
                    강의명
                    <span className="text-red-400 ml-1">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="예: React 완전정복 강의"
                      className="glass-input text-white placeholder-gray-400"
                      onChange={(e) => {
                        field.onChange(e);
                        handleFieldChange('title', e.target.value);
                      }}
                      data-testid={`input-title-${group.id}`}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                  {isUserTyping(group.id, 'title') && (
                    <div className="typing-indicator animate-typing text-xs mt-1">
                      다른 사용자가 입력 중...
                    </div>
                  )}
                </FormItem>
              )}
            />

            {/* URL Input */}
            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="block text-sm font-medium text-gray-200">
                    강의 URL
                    <span className="text-red-400 ml-1">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="url"
                      placeholder="https://example.com/lecture"
                      className="glass-input text-white placeholder-gray-400"
                      onChange={(e) => {
                        field.onChange(e);
                        handleFieldChange('url', e.target.value);
                      }}
                      data-testid={`input-url-${group.id}`}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                </FormItem>
              )}
            />

            {/* 사용자명 Input */}
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="block text-sm font-medium text-gray-200">
                    사용자명
                    <span className="text-red-400 ml-1">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="예: 홍길동"
                      className="glass-input text-white placeholder-gray-400"
                      onChange={(e) => {
                        field.onChange(e);
                        handleFieldChange('username', e.target.value);
                      }}
                      data-testid={`input-username-${group.id}`}
                    />
                  </FormControl>
                  <FormMessage className="text-red-400 text-xs" />
                  {isUserTyping(group.id, 'username') && (
                    <div className="typing-indicator animate-typing text-xs mt-1">
                      다른 사용자가 입력 중...
                    </div>
                  )}
                </FormItem>
              )}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-white/10">
            <Button
              type="button"
              variant="ghost"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="px-4 py-2 glass-button text-red-300 hover:text-red-200 hover:bg-red-500/10"
              data-testid={`button-delete-${group.id}`}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              {deleteMutation.isPending ? "삭제 중..." : "삭제"}
            </Button>
            <Button
              type="submit"
              disabled={updateMutation.isPending}
              className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-medium shadow-lg shadow-cyan-500/25"
              data-testid={`button-save-${group.id}`}
            >
              {updateMutation.isPending ? "저장 중..." : "저장"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
