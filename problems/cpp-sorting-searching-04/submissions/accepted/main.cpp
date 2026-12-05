#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    int best = 0;
    for (int i = 1; i < n; i++)
        if (a[i] < a[best]) best = i;
    cout << a[best] << " " << best + 1 << "\n";
    return 0;
}
