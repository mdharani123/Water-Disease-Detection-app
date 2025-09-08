import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { BookOpen, Play, Clock, Search, GraduationCap, Heart, Droplets } from "lucide-react";
import type { EducationalContent } from "@shared/schema";
import { useLanguage } from "@/lib/i18n";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "hygiene", label: "Hygiene Practices" },
  { value: "water_safety", label: "Water Safety" },
  { value: "disease_prevention", label: "Disease Prevention" },
];

const CATEGORY_ICONS = {
  hygiene: Heart,
  water_safety: Droplets,
  disease_prevention: GraduationCap,
};

export default function Education() {
  const { currentLanguage, setLanguage, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: educationalContent, isLoading } = useQuery({
    queryKey: ['/api/education', currentLanguage],
    queryFn: async () => {
      const response = await fetch(`/api/education?language=${currentLanguage}`);
      if (!response.ok) throw new Error('Failed to fetch educational content');
      return response.json() as Promise<EducationalContent[]>;
    }
  });

  const filteredContent = educationalContent?.filter(content => {
    const matchesCategory = selectedCategory === "all" || content.category === selectedCategory;
    const matchesSearch = content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }) || [];

  const getCategoryIcon = (category: string) => {
    const IconComponent = CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS] || BookOpen;
    return IconComponent;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Health Education</h1>
          <p className="text-muted-foreground">Learn about hygiene, water safety, and disease prevention</p>
        </div>
        
        <Select value={currentLanguage} onValueChange={setLanguage}>
          <SelectTrigger className="w-48" data-testid="select-language">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="as">অসমীয়া (Assamese)</SelectItem>
            <SelectItem value="bn">বাংলা (Bengali)</SelectItem>
            <SelectItem value="mai">मैथिली (Maithili)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={t("searchContent")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48" data-testid="select-category">
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Resources</p>
                <p className="text-2xl font-bold text-foreground">{educationalContent?.length || 0}</p>
              </div>
              <div className="bg-primary/10 p-3 rounded-full">
                <BookOpen className="text-primary h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Available Languages</p>
                <p className="text-2xl font-bold text-foreground">4</p>
              </div>
              <div className="bg-secondary/10 p-3 rounded-full">
                <GraduationCap className="text-secondary h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold text-foreground">3</p>
              </div>
              <div className="bg-accent/10 p-3 rounded-full">
                <Heart className="text-accent h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Educational Content Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-muted rounded-t-lg"></div>
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-full mb-4"></div>
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-muted rounded w-16"></div>
                  <div className="h-8 bg-muted rounded w-20"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredContent.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {searchQuery ? "No content found" : "No educational content available"}
            </h3>
            <p className="text-muted-foreground">
              {searchQuery 
                ? "Try adjusting your search terms or category filter"
                : "Educational content will be available soon"
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContent.map((content) => {
            const CategoryIcon = getCategoryIcon(content.category);
            
            return (
              <Card key={content.id} className="overflow-hidden hover:shadow-lg transition-shadow" data-testid={`content-${content.id}`}>
                {content.imageUrl ? (
                  <img 
                    src={content.imageUrl} 
                    alt={content.title}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-muted flex items-center justify-center">
                    <CategoryIcon className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
                
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-foreground line-clamp-2">{content.title}</h3>
                    <Badge variant="outline" className="ml-2 text-xs">
                      {content.category.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {content.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    {content.duration && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {content.duration} min read
                      </span>
                    )}
                    
                    <Button 
                      size="sm" 
                      className="ml-auto"
                      data-testid={`button-start-${content.id}`}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Start
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Quick Tips Section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Heart className="mr-2 h-5 w-5 text-red-500" />
            Quick Health Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Water Safety</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start">
                  <Droplets className="h-4 w-4 mr-2 mt-0.5 text-blue-500 flex-shrink-0" />
                  Always boil water for at least 1 minute before drinking
                </li>
                <li className="flex items-start">
                  <Droplets className="h-4 w-4 mr-2 mt-0.5 text-blue-500 flex-shrink-0" />
                  Store treated water in clean, covered containers
                </li>
                <li className="flex items-start">
                  <Droplets className="h-4 w-4 mr-2 mt-0.5 text-blue-500 flex-shrink-0" />
                  Use water purification tablets when boiling is not possible
                </li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Hygiene Practices</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start">
                  <Heart className="h-4 w-4 mr-2 mt-0.5 text-red-500 flex-shrink-0" />
                  Wash hands with soap for at least 20 seconds
                </li>
                <li className="flex items-start">
                  <Heart className="h-4 w-4 mr-2 mt-0.5 text-red-500 flex-shrink-0" />
                  Use latrines or designated areas away from water sources
                </li>
                <li className="flex items-start">
                  <Heart className="h-4 w-4 mr-2 mt-0.5 text-red-500 flex-shrink-0" />
                  Keep food covered and eat while hot
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
