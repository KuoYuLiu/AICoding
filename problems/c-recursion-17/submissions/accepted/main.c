#include <stdio.h>

int n, col[10], first[10], total = 0;

int ok(int row, int c) {
    for (int i = 0; i < row; i++)
        if (col[i] == c || col[i] - c == i - row || col[i] - c == row - i) return 0;
    return 1;
}

void place(int row) {
    if (row == n) {
        if (total == 0)
            for (int i = 0; i < n; i++) first[i] = col[i];
        total++;
        return;
    }
    for (int c = 0; c < n; c++)
        if (ok(row, c)) {
            col[row] = c;
            place(row + 1);
        }
}

int main(void) {
    scanf("%d", &n);
    place(0);
    if (total == 0) {
        printf("none\n");
        return 0;
    }
    printf("%d\n", total);
    for (int i = 0; i < n; i++) printf(i == 0 ? "%d" : " %d", first[i] + 1);
    printf("\n");
    return 0;
}
