#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    string line, item;
    getline(cin, line);
    stringstream ss(line);
    int count = 0;
    long long sum = 0, best = 0;
    while (getline(ss, item, ',')) {
        long long v = stoll(item);
        if (count == 0 || v > best) best = v;
        sum += v;
        count++;
    }
    cout << count << " " << sum << " " << best << "\n";
    return 0;
}
