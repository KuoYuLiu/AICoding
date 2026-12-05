#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int r, c;
    scanf("%d %d", &r, &c);
    int **m = malloc(sizeof(int *) * r);
    if (m == NULL) return 1;
    for (int i = 0; i < r; i++) {
        m[i] = malloc(sizeof(int) * c);
        if (m[i] == NULL) return 1;
        for (int j = 0; j < c; j++) scanf("%d", &m[i][j]);
    }
    for (int j = 0; j < c; j++) {
        for (int i = 0; i < r; i++) printf(i == 0 ? "%d" : " %d", m[i][j]);
        printf("\n");
    }
    for (int i = 0; i < r; i++) free(m[i]);
    free(m);
    return 0;
}
