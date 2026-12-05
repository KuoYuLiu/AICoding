#include <stdio.h>
#include <string.h>

int main(void) {
    char t[1001], p[101];
    int found = 0;
    scanf("%1000s %100s", t, p);
    int n = (int)strlen(t), m = (int)strlen(p);
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) {
            printf(found ? " %d" : "%d", i + 1);
            found = 1;
        }
    }
    printf(found ? "\n" : "none\n");
    return 0;
}
