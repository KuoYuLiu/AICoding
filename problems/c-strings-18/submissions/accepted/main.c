#include <stdio.h>
#include <string.h>

int main(void) {
    int n;
    char w[100][31], t[31];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%30s", w[i]);
    for (int i = 0; i < n; i++)
        for (int j = 0; j + 1 < n - i; j++)
            if (strcmp(w[j], w[j + 1]) > 0) {
                strcpy(t, w[j]);
                strcpy(w[j], w[j + 1]);
                strcpy(w[j + 1], t);
            }
    for (int i = 0; i < n; i++) printf("%s\n", w[i]);
    return 0;
}
