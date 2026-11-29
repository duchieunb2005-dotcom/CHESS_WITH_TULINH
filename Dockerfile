# Giai đoạn 1: Build dự án (.NET 10)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy file dự án và khôi phục thư viện
COPY ChessAnalyzer/ChessAnalyzer.csproj ChessAnalyzer/
RUN dotnet restore "ChessAnalyzer/ChessAnalyzer.csproj"

# Copy toàn bộ mã nguồn và publish
COPY ChessAnalyzer/ ChessAnalyzer/
WORKDIR /src/ChessAnalyzer
RUN dotnet publish "ChessAnalyzer.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Giai đoạn 2: Chạy ứng dụng
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

# Cấu hình cổng mặc định cho Render
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "ChessAnalyzer.dll"]
