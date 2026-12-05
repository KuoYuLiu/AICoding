#include <stdio.h>

int main(void) {
    int m, n, found = 0;
    scanf("%d %d", &m, &n);
    for (int x = 0; x * 5 <= m; x++) {
        for (int y = 0; x * 5 + y * 3 <= m; y++) {
            int z = n - x - y;
            if (z >= 0 && z % 3 == 0 && x * 5 + y * 3 + z / 3 == m) {
                printf("%d %d %d\n", x, y, z);
                found = 1;
            }
        }
    }
    if (!found) printf("none\n");
    return 0;
}
