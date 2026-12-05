#include <stdio.h>

int main(void) {
    int n, x, st[1000], top = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (top > 0 && st[top - 1] == x) top--;
        else st[top++] = x;
    }
    if (top == 0) printf("empty");
    for (int i = 0; i < top; i++) printf(i == 0 ? "%d" : " %d", st[i]);
    printf("\n");
    return 0;
}
