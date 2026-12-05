#include <stdio.h>
#include <string.h>

int main(void) {
    char name[31], buf[64];
    scanf("%30s", name);
    if (strcmp(name, "make") == 0) {
        FILE *w = fopen(name, "w");
        if (w == NULL) return 1;
        fprintf(w, "made\n");
        fclose(w);
    }
    FILE *fp = fopen(name, "r");
    if (fp == NULL) {
        printf("cannot open %s\n", name);
        return 0;
    }
    if (fgets(buf, sizeof buf, fp) != NULL) printf("%s", buf);
    fclose(fp);
    return 0;
}
