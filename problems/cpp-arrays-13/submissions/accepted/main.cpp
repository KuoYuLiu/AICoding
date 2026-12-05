#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, x, cnt[1001] = {0};
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> x;
        cnt[x]++;
    }
    int best = 0;
    for (int v = 1; v <= 1000; v++)
        if (cnt[v] > cnt[best]) best = v;
    cout << best << " " << cnt[best] << "\n";
    return 0;
}
