#include <stdio.h>
#include <string.h>

int main(void) {
    char a[101], b[101];
    int cnt[26] = {0};
    scanf("%100s %100s", a, b);
    for (int i = 0; a[i] != '\0'; i++) cnt[a[i] - 'a']++;
    for (int i = 0; b[i] != '\0'; i++) cnt[b[i] - 'a']--;
    int ok = 1;
    for (int c = 0; c < 26; c++)
        if (cnt[c] != 0) ok = 0;
    printf(ok ? "yes\n" : "no\n");
    return 0;
}
