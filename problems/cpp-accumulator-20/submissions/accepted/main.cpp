#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, cnt[10] = {0};
    long long x;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        if (x == 0) cnt[0]++;
        while (x > 0) {
            cnt[x % 10]++;
            x /= 10;
        }
    }
    for (int d = 0; d < 10; d++)
        if (cnt[d] > 0) cout << d << " " << cnt[d] << "\n";
    return 0;
}
