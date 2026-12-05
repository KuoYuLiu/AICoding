#include <iostream>
#include <string>
using namespace std;

int main() {
    long long bal;
    int q, count = 0, reward = 0;
    cin >> bal >> q;
    for (int i = 0; i < q; i++) {
        string cmd;
        long long x;
        cin >> cmd >> x;
        if (cmd == "top") {
            if (x > 10000) cout << "limit\n";
            else bal += x;
        } else if (bal < x) {
            cout << "fail\n";
        } else {
            bal -= x;
            count++;
            if (count % 5 == 0) {
                bal += 10;
                reward += 10;
            }
        }
    }
    cout << bal << " " << count << " " << reward << "\n";
    return 0;
}
