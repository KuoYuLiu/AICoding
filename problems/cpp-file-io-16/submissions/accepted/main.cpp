#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n, q, k;
    cin >> n;
    {
        ofstream out("recs.bin", ios::binary);
        for (int i = 0; i < 2 * n; i++) {
            int x;
            cin >> x;
            out.write(reinterpret_cast<const char *>(&x), sizeof x);
        }
    }
    ifstream in("recs.bin", ios::binary);
    cin >> q;
    while (q--) {
        cin >> k;
        if (k < 1 || k > n) {
            cout << "invalid\n";
            continue;
        }
        in.seekg((long long)(k - 1) * 8);
        int id, score;
        in.read(reinterpret_cast<char *>(&id), sizeof id);
        in.read(reinterpret_cast<char *>(&score), sizeof score);
        cout << id << " " << score << "\n";
    }
    return 0;
}
