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

fn vnoise_0( p_1 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(p_1);
    var f_0 : vec2<f32> = fract(p_1);
    var u_1 : vec2<f32> = f_0 * f_0 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_0);
    var _S2 : f32 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2<f32>(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_0 + vec2<f32>(1.0f, 1.0f)), _S2), u_1.y);
}

fn rot_0( p_2 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S3 : f32 = p_2.x;
    var _S4 : f32 = p_2.y;
    return vec2<f32>(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

fn fbm_0( p_3 : vec2<f32>) -> f32
{
    var _S5 : vec2<f32> = p_3;
    var i_1 : i32 = i32(0);
    var a_1 : f32 = 0.5f;
    var s_1 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_2 : f32 = s_1 + a_1 * vnoise_0(_S5);
        var _S6 : vec2<f32> = rot_0(_S5, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_2 : f32 = a_1 * 0.5f;
        var _S7 : i32 = i_1 + i32(1);
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

fn gust_0( p_4 : vec2<f32>,  t_0 : f32) -> f32
{
    return sin(p_4.x * 0.80000001192092896f + p_4.y * 0.5f - t_0 * 2.2000000476837158f) * 0.5f + (fbm_0(p_4 * vec2<f32>(0.34999999403953552f) - vec2<f32>(t_0 * 0.5f, 0.0f)) - 0.5f) * 1.2000000476837158f;
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var col_0 : vec3<f32>;
    var col_1 : vec3<f32>;
    var k_0 : i32;
    var _S8 : bool;
    var uv_0 : vec2<f32> = fragCoord_0 / res_0;
    var _S9 : f32 = uv_0.y;
    var col_2 : vec3<f32> = mix(vec3<f32>(0.11999999731779099f, 0.2800000011920929f, 0.079999998211860657f), mix(vec3<f32>(0.75f, 0.85000002384185791f, 0.69999998807907104f), vec3<f32>(0.44999998807907104f, 0.69999998807907104f, 0.94999998807907104f), vec3<f32>(_S9)), vec3<f32>(smoothstep(0.55000001192092896f, 1.0f, _S9)));
    var layer_0 : i32 = i32(0);
    loop
    {
        if((layer_0 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var fl_0 : f32 = f32(layer_0);
        var scale_0 : f32 = 0.045000001788139343f + fl_0 * 0.02500000037252903f;
        var _S10 : f32 = 0.62000000476837158f - fl_0 * 0.10999999940395355f;
        var cells_0 : f32 = 1.0f / scale_0;
        var _S11 : f32 = uv_0.x;
        var _S12 : f32 = _S11 * cells_0 * 1.6000000238418579f;
        col_1 = col_2;
        k_0 = i32(-2);
        loop
        {
            if((k_0 <= i32(2)))
            {
            }
            else
            {
                break;
            }
            var cx_0 : f32 = floor(_S12) + f32(k_0);
            var h2_0 : f32 = hash21_0(vec2<f32>(cx_0, fl_0 + 10.0f));
            var bx_0 : f32 = (cx_0 + hash21_0(vec2<f32>(cx_0, fl_0))) / (cells_0 * 1.6000000238418579f);
            var hrel_0 : f32 = (_S9 - _S10) / ((0.11999999731779099f + 0.10000000149011612f * h2_0) * (0.60000002384185791f + fl_0 * 0.25f));
            if((hrel_0 < 0.0f))
            {
                _S8 = true;
            }
            else
            {
                _S8 = (hrel_0 > 1.0f);
            }
            if(_S8)
            {
                k_0 = k_0 + i32(1);
                continue;
            }
            var width_0 : f32 = scale_0 * 0.15999999642372131f * (1.0f - hrel_0) + 0.00079999997979030013f;
            var _S13 : f32 = abs(_S11 - bx_0 - gust_0(vec2<f32>(bx_0 * 6.0f, fl_0), time_1) * 0.059999998658895493f * (0.5f + fl_0 * 0.20000000298023224f) * hrel_0 * hrel_0 - (h2_0 - 0.5f) * 0.029999999329447746f * hrel_0);
            if((_S13 < width_0))
            {
                col_0 = mix(vec3<f32>(0.15000000596046448f, 0.34999999403953552f, 0.079999998211860657f), vec3<f32>(0.55000001192092896f, 0.75f, 0.20000000298023224f), vec3<f32>(h2_0)) * vec3<f32>((0.55000001192092896f + 0.44999998807907104f * hrel_0)) * vec3<f32>((0.60000002384185791f + 0.10000000149011612f * fl_0)) + vec3<f32>(0.10000000149011612f, 0.11999999731779099f, 0.019999999552965164f) * vec3<f32>(smoothstep(width_0 * 0.5f, 0.0f, _S13)) * vec3<f32>(hrel_0);
            }
            else
            {
                col_0 = col_1;
            }
            col_1 = col_0;
            k_0 = k_0 + i32(1);
        }
        var _S14 : i32 = layer_0 + i32(1);
        col_2 = col_1;
        layer_0 = _S14;
    }
    k_0 = i32(0);
    loop
    {
        if((k_0 < i32(4)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(k_0);
        var sx_0 : f32 = 0.15000000596046448f + fi_0 * 0.23999999463558197f + 0.029999999329447746f * sin(fi_0 * 5.0f);
        var wind_0 : f32 = gust_0(vec2<f32>(sx_0 * 6.0f, 3.0f), time_1 + fi_0) * 0.05000000074505806f;
        var hrel_1 : f32 = (_S9 - 0.11999999731779099f) / 0.44999998807907104f;
        if((hrel_1 > 0.0f))
        {
            _S8 = (hrel_1 < 1.0f);
        }
        else
        {
            _S8 = false;
        }
        var _S15 : bool;
        if(_S8)
        {
            _S15 = ((abs(uv_0.x - sx_0 - wind_0 * hrel_1 * hrel_1)) < 0.0040000001899898052f);
        }
        else
        {
            _S15 = false;
        }
        if(_S15)
        {
            col_0 = vec3<f32>(0.20000000298023224f, 0.34999999403953552f, 0.10000000149011612f);
        }
        else
        {
            col_0 = col_2;
        }
        col_1 = col_0;
        var j_0 : i32 = i32(0);
        loop
        {
            if((j_0 < i32(5)))
            {
            }
            else
            {
                break;
            }
            var fj_0 : f32 = f32(j_0);
            var ly_0 : f32 = 0.30000001192092896f + fj_0 * 0.059999998658895493f;
            var side_0 : f32;
            if((j_0 % i32(2)) == i32(0))
            {
                side_0 = 1.0f;
            }
            else
            {
                side_0 = -1.0f;
            }
            var hr_0 : f32 = (ly_0 - 0.11999999731779099f) / 0.44999998807907104f;
            var q_2 : vec2<f32> = rot_0(uv_0 - vec2<f32>(sx_0 + wind_0 * hr_0 * hr_0 + side_0 * 0.045000001788139343f, ly_0 + 0.019999999552965164f * sin(time_1 * 2.0f + fj_0 + fi_0)), side_0 * (0.60000002384185791f + 0.30000001192092896f * sin(time_1 * 1.5f + fj_0)) + wind_0 * 3.0f);
            q_2[i32(0)] = q_2[i32(0)] * 0.55000001192092896f;
            if(((length(q_2 * vec2<f32>(1.0f, 2.2000000476837158f)) - 0.035000000149011612f) < 0.0f))
            {
                col_1 = mix(vec3<f32>(0.25f, 0.5f, 0.11999999731779099f), vec3<f32>(0.44999998807907104f, 0.64999997615814209f, 0.18000000715255737f), vec3<f32>((fj_0 / 5.0f)));
            }
            j_0 = j_0 + i32(1);
        }
        var _S16 : i32 = k_0 + i32(1);
        col_2 = col_1;
        k_0 = _S16;
    }
    return vec4<f32>(col_2, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S17 : f32 = pos_0.x;
    var _S18 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S18 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S18 = pos_0.y;
    }
    var _S19 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S17, _S18), u_0.resolution_0, u_0.time_0) );
    return _S19;
}

