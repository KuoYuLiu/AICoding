#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
using namespace std;

class Player {
public:
    string name;
    int score;

    Player(string n, int s) : name(n), score(s) {}

    bool operator<(const Player &o) const {
        if (score != o.score) return score > o.score;
        return name < o.name;
    }
};

int main() {
    int n;
    cin >> n;
    vector<Player> ps;
    for (int i = 0; i < n; i++) {
        string name;
        int score;
        cin >> name >> score;
        ps.push_back(Player(name, score));
    }
    sort(ps.begin(), ps.end());
    for (int i = 0; i < n; i++) cout << i + 1 << ". " << ps[i].name << " " << ps[i].score << "\n";
    return 0;
}
