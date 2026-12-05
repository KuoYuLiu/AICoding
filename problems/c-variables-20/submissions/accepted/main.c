#include <stdio.h>

int main(void) {
    int hcm, w;
    scanf("%d %d", &hcm, &w);
    double h = hcm / 100.0;
    double bmi = w / (h * h);
    printf("%.1f\n", bmi);
    if (bmi < 18.5) {
        printf("過輕\n");
        printf("建議增加 %.1f 公斤\n", 18.5 * h * h - w);
    } else if (bmi < 24) {
        printf("正常\n");
    } else if (bmi < 27) {
        printf("過重\n");
        printf("建議減少 %.1f 公斤\n", w - 24 * h * h);
    } else {
        printf("肥胖\n");
        printf("建議減少 %.1f 公斤\n", w - 24 * h * h);
    }
    return 0;
}
