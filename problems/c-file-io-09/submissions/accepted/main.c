#include <stdio.h>

int main(void) {
    int n, a[1000], b[1000];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    FILE *fp = fopen("data.bin", "wb");
    if (fp == NULL) return 1;
    fwrite(a, sizeof(int), (size_t)n, fp);
    fclose(fp);
    fp = fopen("data.bin", "rb");
    if (fp == NULL) return 1;
    fseek(fp, 0, SEEK_END);
    long size = ftell(fp);
    rewind(fp);
    size_t got = fread(b, sizeof(int), (size_t)n, fp);
    fclose(fp);
    int mx = b[0];
    for (size_t i = 1; i < got; i++)
        if (b[i] > mx) mx = b[i];
    printf("%ld\n%d\n", size, mx);
    return 0;
}
