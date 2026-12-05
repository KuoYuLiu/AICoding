#include <stdio.h>
#include <string.h>

int main(void) {
    char a[51], b[51], out[110];
    scanf("%50s %50s", a, b);
    strcpy(out, a);
    strcat(out, "_");
    strcat(out, b);
    printf("%s\n%d\n", out, (int)strlen(out));
    return 0;
}
