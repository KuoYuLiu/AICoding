#include <stdio.h>
#include <string.h>

int main(void) {
    char key[21], line[128];
    int n;
    scanf("%20s %d ", key, &n);
    size_t kl = strlen(key);
    FILE *fp = fopen("plain.txt", "w");
    if (fp == NULL) return 1;
    for (int i = 0; i < n; i++) {
        fgets(line, sizeof line, stdin);
        fputs(line, fp);
    }
    fclose(fp);
    FILE *in = fopen("plain.txt", "rb"), *out = fopen("backup.bin", "wb");
    if (in == NULL || out == NULL) return 1;
    int c;
    size_t k = 0;
    while ((c = fgetc(in)) != EOF) fputc(c ^ key[k++ % kl], out);
    fclose(in);
    fclose(out);
    static char plain[4096], dec[4096];
    size_t pn = 0, dn = 0;
    in = fopen("plain.txt", "rb");
    if (in == NULL) return 1;
    while ((c = fgetc(in)) != EOF) plain[pn++] = (char)c;
    fclose(in);
    in = fopen("backup.bin", "rb");
    if (in == NULL) return 1;
    k = 0;
    while ((c = fgetc(in)) != EOF) dec[dn++] = (char)(c ^ key[k++ % kl]);
    fclose(in);
    fwrite(dec, 1, dn, stdout);
    printf("%zu\n%s\n", dn, dn == pn && memcmp(plain, dec, pn) == 0 ? "match" : "mismatch");
    return 0;
}
