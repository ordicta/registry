struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn modf2_0( x_0 : vec2<f32>,  y_0 : vec2<f32>) -> vec2<f32>
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn hexCell_0( p_1 : vec2<f32>,  id_0 : ptr<function, vec2<f32>>) -> vec2<f32>
{
    const s_0 : vec2<f32> = vec2<f32>(1.0f, 1.7320507764816284f);
    var _S2 : vec2<f32> = s_0 * vec2<f32>(0.5f);
    var a_0 : vec2<f32> = modf2_0(p_1, s_0) - _S2;
    var b_0 : vec2<f32> = modf2_0(p_1 - _S2, s_0) - _S2;
    var gv_0 : vec2<f32>;
    if(((dot(a_0, a_0)) < (dot(b_0, b_0))))
    {
        gv_0 = a_0;
    }
    else
    {
        gv_0 = b_0;
    }
    (*id_0) = p_1 - gv_0;
    return gv_0;
}

fn hexDist_0( p_2 : vec2<f32>) -> f32
{
    var _S3 : vec2<f32> = abs(p_2);
    return max(dot(_S3, normalize(vec2<f32>(1.0f, 1.7320507764816284f))), _S3.x);
}

fn modf1_0( x_1 : f32,  y_1 : f32) -> f32
{
    return x_1 - y_1 * floor(x_1 / y_1);
}

fn tonemap_0( c_0 : vec3<f32>) -> vec3<f32>
{
    var _S4 : vec3<f32> = max(c_0, vec3<f32>(0.0f));
    return _S4 / (vec3<f32>(1.0f) + _S4);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S5 : vec2<f32> = vec2<f32>(2.0f);
    var uv_0 : vec2<f32> = (_S5 * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 3.4000000953674316f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0, -1.7999999523162842f));
    var _S6 : vec3<f32> = vec3<f32>(0.0099999997764825821f, 0.014999999664723873f, 0.029999999329447746f) + vec3<f32>((0.029999999329447746f * hash21_0(floor(fragCoord_0 / _S5)) * step(0.98500001430511475f, hash21_0(floor(uv_0 * vec2<f32>(40.0f))))));
    var b_1 : f32 = dot(ro_0, rd_0);
    var _S7 : f32 = dot(ro_0, ro_0);
    var _S8 : f32 = b_1 * b_1;
    var h_0 : f32 = _S8 - (_S7 - 1.0f);
    var col_0 : vec3<f32>;
    if(((_S8 - _S7 + 0.090000003576278687f) > 0.0f))
    {
        col_0 = vec3<f32>(0.89999997615814209f, 0.60000002384185791f, 0.20000000298023224f) * vec3<f32>((0.60000002384185791f + 0.40000000596046448f * sin(time_1 * 5.0f)));
    }
    else
    {
        col_0 = _S6;
    }
    if((h_0 > 0.0f))
    {
        var p_3 : vec3<f32> = ro_0 + rd_0 * vec3<f32>((- b_1 - sqrt(h_0)));
        var fres_0 : f32 = pow(1.0f - saturate(dot(p_3, - rd_0)), 2.5f);
        var id_1 : vec2<f32>;
        var edge_0 : f32 = smoothstep(0.41999998688697815f, 0.5f, hexDist_0(hexCell_0(vec2<f32>(atan2(p_3.z, p_3.x) + time_1 * 0.10000000149011612f, asin(clamp(p_3.y, -1.0f, 1.0f))) * vec2<f32>(4.0f), &(id_1))));
        var i_0 : i32 = i32(0);
        var energy_0 : f32 = 0.0f;
        loop
        {
            if((i_0 < i32(3)))
            {
            }
            else
            {
                break;
            }
            var fi_0 : f32 = f32(i_0);
            var _S9 : f32 = time_1 + fi_0 * 0.80000001192092896f;
            var tt_0 : f32 = modf1_0(_S9, 2.4000000953674316f);
            var ang_0 : f32 = acos(clamp(dot(p_3, normalize(vec3<f32>(sin(fi_0 * 2.0999999046325684f + floor(_S9 / 2.4000000953674316f) * 1.7000000476837158f), cos(fi_0 * 1.2999999523162842f + floor(_S9 / 2.4000000953674316f)), 1.0f))), -1.0f, 1.0f));
            var energy_1 : f32 = energy_0 + (smoothstep(0.25f, 0.0f, abs(ang_0 - tt_0 * 0.89999997615814209f)) * (1.0f - tt_0 / 2.4000000953674316f) + smoothstep(0.30000001192092896f, 0.0f, ang_0) * (1.0f - tt_0 / 2.4000000953674316f) * 0.5f);
            i_0 = i_0 + i32(1);
            energy_0 = energy_1;
        }
        const shield_0 : vec3<f32> = vec3<f32>(0.15000000596046448f, 0.5f, 1.0f);
        col_0 = col_0 + shield_0 * vec3<f32>((fres_0 * 0.89999997615814209f + edge_0 * (0.11999999731779099f + 0.25f * fres_0))) + mix(shield_0, vec3<f32>(0.60000002384185791f, 0.89999997615814209f, 1.0f), vec3<f32>(0.5f)) * vec3<f32>(energy_0) * vec3<f32>((0.40000000596046448f + edge_0 * 1.2000000476837158f)) + vec3<f32>(0.05000000074505806f, 0.10000000149011612f, 0.20000000298023224f) * vec3<f32>(0.30000001192092896f);
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0)), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S10 : f32 = pos_0.x;
    var _S11 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S11 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S11 = pos_0.y;
    }
    var _S12 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S10, _S11), u_0.resolution_0, u_0.time_0) );
    return _S12;
}

