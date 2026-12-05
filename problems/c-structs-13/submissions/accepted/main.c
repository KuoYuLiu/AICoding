#include <stdio.h>
#include <string.h>
#include <string.h>

struct Contact {
    char name[31];
    char phone[21];
};

int main(void) {
    struct Contact c[100];
    int n, q;
    char key[31];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%30s %20s", c[i].name, c[i].phone);
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%30s", key);
        int found = -1;
        for (int i = 0; i < n; i++)
            if (strcmp(c[i].name, key) == 0) {
                found = i;
                break;
            }
        printf("%s\n", found >= 0 ? c[found].phone : "not found");
    }
    return 0;
}
