#include <stdio.h>

int moves = 0;

void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;
    hanoi(n - 1, from, to, via);
    printf("%d: %c -> %c\n", n, from, to);
    moves++;
    hanoi(n - 1, via, from, to);
}

int main(void) {
    int n;
    scanf("%d", &n);
    hanoi(n, 'A', 'B', 'C');
    printf("%d\n", moves);
    return 0;
}
