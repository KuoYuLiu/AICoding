#include <stdio.h>

int main(void) {
    char s[128];
    scanf("%127s", s);
    int len = 0, up = 0, low = 0, dig = 0;
    for (int i = 0; s[i]; i++) {
        len++;
        if (s[i] >= 'A' && s[i] <= 'Z') up = 1;
        if (s[i] >= 'a' && s[i] <= 'z') low = 1;
        if (s[i] >= '0' && s[i] <= '9') dig = 1;
    }
    int score = (len >= 8) + up + low + dig;
    printf(score == 4 ? "strong\n" : score >= 2 ? "medium\n" : "weak\n");
    return 0;
}
