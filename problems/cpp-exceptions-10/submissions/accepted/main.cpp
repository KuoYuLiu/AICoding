#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <stdexcept>
#include <sstream>
#include <map>
using namespace std;

struct ScoreError : runtime_error {
    explicit ScoreError(const string &name) : runtime_error("bad score for " + name) {}
};

int checkScore(const string &name, int score) {
    if (score < 0 || score > 100) throw ScoreError(name);
    return score;
}

int main() {
    int n, score, ok = 0;
    long long sum = 0;
    string name;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> name >> score;
        try {
            sum += checkScore(name, score);
            ok++;
        } catch (const ScoreError &e) {
            cout << e.what() << "\n";
        }
    }
    if (ok == 0) cout << "no valid scores\n";
    else cout << fixed << setprecision(1) << (double)sum / ok << "\n";
    return 0;
}
