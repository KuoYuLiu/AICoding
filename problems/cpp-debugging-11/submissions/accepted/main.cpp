#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int n, count = 0;
    long long sum = 0;
    cin >> n;
    for (int i = 1; i <= n; i++)
        if (i % 3 == 0 || i % 5 == 0) {
            sum += i;
            count++;
        }
    cout << sum << " " << count << "\n";
    return 0;
}
