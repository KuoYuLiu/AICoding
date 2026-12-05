#include <stdio.h>

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }
int mx(int a, int b) { return a > b ? a : b; }

int main(void) {
    int (*ops[4])(int, int) = {add, sub, mul, mx};
    int q, op, a, b;
    scanf("%d", &q);
    while (q-- > 0) {
        scanf("%d %d %d", &op, &a, &b);
        printf("%d\n", ops[op](a, b));
    }
    return 0;
}
