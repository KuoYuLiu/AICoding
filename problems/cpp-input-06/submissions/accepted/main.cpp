#include <iostream>
using namespace std;

int main() {
    long long x, sum = 0;
    int count = 0;
    while (cin >> x) {
        sum += x;
        count++;
    }
    cout << count << " " << sum << "\n";
    return 0;
}
