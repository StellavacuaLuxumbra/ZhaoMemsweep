#include <windows.h>
#include <cstdio>
#include <shellapi.h>
using U=unsigned long long;
typedef long(NTAPI*Nf)(ULONG,PVOID,ULONG); static Nf gN;
U gA(){MEMORYSTATUSEX m={sizeof m};GlobalMemoryStatusEx(&m);return m.ullAvailPhys;}
void EnP(const char*n){
	HANDLE t;if(!OpenProcessToken(GetCurrentProcess(),0x28,&t))return;
	LUID l;TOKEN_PRIVILEGES tp={1};
	if(LookupPrivilegeValueA(0,n,&l)){tp.Privileges[0].Luid=l;tp.Privileges[0].Attributes=2;
		AdjustTokenPrivileges(t,0,&tp,sizeof(tp),0,0);}
	CloseHandle(t);
}
bool IsEl(){
	HANDLE t;BOOL e=0;
	if(OpenProcessToken(GetCurrentProcess(),8,&t)){
		TOKEN_ELEVATION te;DWORD s;
		if(GetTokenInformation(t,(TOKEN_INFORMATION_CLASS)20,&te,sizeof(te),&s))e=te.TokenIsElevated;
		CloseHandle(t);
	}
	return e;
}
void Elv(){
	wchar_t p[MAX_PATH];GetModuleFileNameW(0,p,MAX_PATH);
	SHELLEXECUTEINFOW s={sizeof s};
	s.lpVerb=L"runas";s.lpFile=p;s.nShow=SW_SHOWNORMAL;s.fMask=SEE_MASK_NOASYNC;
	ShellExecuteExW(&s);ExitProcess(0);
}
long nS(ULONG c,PVOID d,ULONG s){
	if(!gN)gN=(Nf)GetProcAddress(GetModuleHandleW(L"ntdll"),"NtSetSystemInformation");
	return gN?gN(c,d,s):0xC0000001;
}
void rC(){
	printf("正在清理中 Sweeping memory\n");fflush(stdout);
	int v; v=2;nS(80,&v,4);v=3;nS(80,&v,4);v=4;nS(80,&v,4);v=5;nS(80,&v,4);
	typedef BOOL(WINAPI*F)(HANDLE,HANDLE,DWORD);
	F sf=(F)GetProcAddress(GetModuleHandleW(L"kernel32"),"SetSystemFileCacheSize");
	if(sf)sf((HANDLE)-1,(HANDLE)-1,0);
	SetProcessWorkingSetSize(GetCurrentProcess(),(SIZE_T)-1,(SIZE_T)-1);
}
int main(){
	if(!IsEl())Elv();
	EnP("SeProfileSingleProcessPrivilege");EnP("SeIncreaseQuotaPrivilege");
	U b=gA();rC();Sleep(150);
	U a=gA(),d=a>b?a-b:0;
	printf("清理完成 Finished!\n");
	printf("清理了%.2fGB，目前%.2fGB\nSweeped %.2fGB,now %.2fGB",d/1073741824.,a/1073741824.,d/1073741824.,a/1073741824.);
	fflush(stdout);getchar();return 0;
}
